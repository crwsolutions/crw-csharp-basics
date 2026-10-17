<span class="kicker">C# Basics</span>

# Inheritance — voorbeeld
<span class="r-accent"></span>

`FileInfo` en `DirectoryInfo` erfen beide van `FileSystemInfo`.
<!-- .element: class="lead" -->

```mermaid
graph BT
    A["FileSystemInfo<br/>- CreationTime"]
    B["FileInfo"] --> A
    C["DirectoryInfo"] --> A
```

```csharp
var bestand = new FileInfo("notities.txt");
var map = new DirectoryInfo("C:\\MijnBestanden");

Console.WriteLine(bestand.CreationTime);  // 15-06-1985 10:30
Console.WriteLine(map.CreationTime);      // 24-01-2020 08:00
```
