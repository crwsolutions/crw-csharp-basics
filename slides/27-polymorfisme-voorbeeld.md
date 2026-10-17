<span class="kicker">C# Basics</span>

# Polymorfisme — voorbeeld
<span class="r-accent"></span>

`PrintItems` werkt met elk type dat `IEnumerable` implementeert.
<!-- .element: class="lead" -->

```mermaid
graph BT
    A["IEnumerable"]
    B["List"] -.-> A
    C["Array"] -.-> A
    D["HashSet"] -.-> A
```

```csharp
var lijst = new List<object> { 1, "hallo", true };
var array = new object[] { 1, 2, 3 };

PrintItems(lijst);
PrintItems(array);
```
