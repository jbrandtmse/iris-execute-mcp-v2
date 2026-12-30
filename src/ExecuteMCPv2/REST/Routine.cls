Include %occName

/// REST handler for the stored object code of routines and classes.
/// <p>Serves <code>GET /routine/objcode</code>. The handler only reads: it returns the
/// stored bytes of one routine (or of every object-code routine of one class) from
/// <code>^rOBJ</code> as base64, with the entry's subnodes, its <code>^rINDEX</code>
/// entry and the database it is mapped to. It never writes a global, and nothing it
/// reads is executed, evaluated, compiled or loaded: the caller's name is validated
/// against a fixed grammar and used only as a global subscript. Decoding the bytes is
/// the caller's job.</p>
Class ExecuteMCPv2.REST.Routine Extends ExecuteMCPv2.REST.Base
{

/// Longest routine or class name accepted.
Parameter MAXNAMELENGTH As %Integer = 255;

/// Highest code-routine number a class is resolved to (<code>.0</code> to <code>.15</code>).
Parameter MAXCODEROUTINE As %Integer = 15;

/// Most subnodes reported per routine.
Parameter MAXSUBNODES As %Integer = 16;

/// Longest prefix of a subnode value returned, in characters.
Parameter MAXSUBNODEVALUE As %Integer = 256;

/// Read the stored object code of a routine or class.
/// <p>Reads query parameters <code>name</code> (a routine such as <code>MyApp.Utils.1</code>
/// or a class such as <code>MyApp.Utils</code>, with an optional <code>.cls</code> suffix) and
/// <code>namespace</code> from <code>%request</code>. A name that is a routine with object code
/// resolves to that one routine; otherwise the name is read as a class and each of its
/// <code>.0</code> to <code>.15</code> code routines that has object code is returned.
/// A <code>.cls</code> suffix always means a class. Returns <code>name</code>,
/// <code>namespace</code>, <code>irisVersion</code>, <code>resolvedAs</code>
/// (<code>routine</code>, <code>class</code> or <code>none</code>), <code>classDefined</code>
/// and <code>routines</code>, each routine carrying <code>routine</code>,
/// <code>storedBase64</code>, <code>storedLength</code>, <code>subnodes</code>,
/// <code>indexEntry</code> and <code>database</code>.</p>
ClassMethod ObjCode() As %Status
{
    Set tSC = $$$OK
    Set tOrigNS = $NAMESPACE
    Try {
        ; Read query parameters
        Set tName = $Get(%request.Data("name", 1))
        Set tNamespace = $Get(%request.Data("namespace", 1))

        ; Validate required inputs
        Set tSC = ##class(ExecuteMCPv2.Utils).ValidateRequired(tName, "name")
        If $$$ISERR(tSC) { Do ..RenderResponseBody(##class(ExecuteMCPv2.Utils).SanitizeError(tSC)) Set tSC = $$$OK Quit }

        ; A .cls suffix (any case) means a class
        Set tIsClass = 0
        Set tLen = $Length(tName)
        If (tLen > 4) && ($ZConvert($Extract(tName, tLen - 3, tLen), "L") = ".cls") {
            Set tIsClass = 1
            Set tName = $Extract(tName, 1, tLen - 4)
        }

        ; Validate the name before any namespace switch or read
        If ($Length(tName) > ..#MAXNAMELENGTH) || (tName '? .1"%"1A.AN.(1"."1.AN)) {
            Set tSC = $$$ERROR($$$GeneralError, "Invalid routine or class name '" _ tName _ "'. Use a routine or class name such as MyApp.Utils.1 or MyApp.Utils.")
            Do ..RenderResponseBody(##class(ExecuteMCPv2.Utils).SanitizeError(tSC))
            Set tSC = $$$OK
            Quit
        }

        ; Switch namespace if specified
        If tNamespace '= "" {
            Set tSC = ##class(ExecuteMCPv2.Utils).SwitchNamespace(tNamespace, .tOrigNS)
            If $$$ISERR(tSC) { Do ..RenderResponseBody(##class(ExecuteMCPv2.Utils).SanitizeError(tSC)) Set tSC = $$$OK Quit }
        }
        Set tEffectiveNS = $NAMESPACE

        ; Resolve the name to routines by direct lookup
        Set tResolved = "none"
        Set tNames = ""
        If 'tIsClass && ($Data(^rOBJ(tName)) # 2) {
            Set tResolved = "routine"
            Set tNames = $ListBuild(tName)
        } Else {
            Set tBase = $Piece($$$nameClassRoutineNameGet(tName, 0), ".", 1, *-1)
            For tK = 0:1:..#MAXCODEROUTINE {
                Set tRoutine = tBase _ "." _ tK
                If $Data(^rOBJ(tRoutine)) # 2 Set tNames = tNames _ $ListBuild(tRoutine)
            }
            If tNames '= "" Set tResolved = "class"
        }
        Set tClassDefined = ##class(%Dictionary.ClassDefinition).%ExistsId(tName)

        ; Read each routine
        Set tRoutines = []
        For tI = 1:1:$ListLength(tNames) {
            Set tRoutine = $List(tNames, tI)
            Set tValue = $Get(^rOBJ(tRoutine))
            Set tRec = {}
            Do tRec.%Set("routine", tRoutine)
            Do tRec.%Set("storedBase64", $System.Encryption.Base64Encode(tValue, 1))
            Do tRec.%Set("storedLength", $Length(tValue), "number")

            ; First-level subnodes that hold a value
            Set tSubs = []
            Set tSub = ""
            Set tSeen = 0
            For {
                Set tSub = $Order(^rOBJ(tRoutine, tSub))
                If tSub = "" Quit
                Set tSeen = tSeen + 1
                If (tSeen > (..#MAXSUBNODES * 4)) || (tSubs.%Size() >= ..#MAXSUBNODES) Quit
                If $Data(^rOBJ(tRoutine, tSub)) # 2 {
                    Set tSubValue = $Get(^rOBJ(tRoutine, tSub))
                    Set tSubRec = {}
                    Do tSubRec.%Set("name", tSub)
                    Do tSubRec.%Set("length", $Length(tSubValue), "number")
                    Do tSubRec.%Set("base64", $System.Encryption.Base64Encode($Extract(tSubValue, 1, ..#MAXSUBNODEVALUE), 1))
                    Do tSubs.%Push(tSubRec)
                }
            }
            Do tRec.%Set("subnodes", tSubs)

            ; The routine index entry for the object code, a $ListBuild(timestamp, size)
            If ($Data(^rINDEX(tRoutine, "OBJ")) # 2) && $ListValid(^rINDEX(tRoutine, "OBJ")) {
                Set tIndex = ^rINDEX(tRoutine, "OBJ")
                Set tIndexRec = {}
                Do tIndexRec.%Set("timestamp", $ListGet(tIndex, 1))
                Do tIndexRec.%Set("size", $ListGet(tIndex, 2))
                Do tRec.%Set("indexEntry", tIndexRec)
            } Else {
                Do tRec.%Set("indexEntry", "", "null")
            }

            ; The database the object code is mapped to: <system>^<directory>
            Set tDest = ##class(%SYS.Namespace).GetRoutineDest(tEffectiveNS, tRoutine, "OBJ")
            Set tDatabase = {}
            Do tDatabase.%Set("system", $Piece(tDest, "^", 1))
            Do tDatabase.%Set("directory", $Piece(tDest, "^", 2, *))
            Do tRec.%Set("database", tDatabase)

            Do tRoutines.%Push(tRec)
        }

        ; Restore namespace before rendering response
        Set $NAMESPACE = tOrigNS

        ; Return result
        Set tResult = {}
        Do tResult.%Set("name", tName)
        Do tResult.%Set("namespace", tEffectiveNS)
        Do tResult.%Set("irisVersion", $ZVersion)
        Do tResult.%Set("resolvedAs", tResolved)
        Do tResult.%Set("classDefined", tClassDefined, "boolean")
        Do tResult.%Set("routines", tRoutines)
        Do ..RenderResponseBody($$$OK, , tResult)
    } Catch ex {
        Set $NAMESPACE = tOrigNS
        Do ..RenderResponseBody(##class(ExecuteMCPv2.Utils).SanitizeError(ex.AsStatus()))
        Set tSC = $$$OK
    }
    Quit tSC
}

}
