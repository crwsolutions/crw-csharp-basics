<span class="kicker">C# Basics</span>

# Polymorfisme
<span class="r-accent"></span>

Verschillende types, hetzelfde gedrag. Je code werkt met de **interface**, niet met het specifieke type.
<!-- .element: class="lead" -->

###### Syntax

```csharp
void PrintItems(IEnumerable items)
{
    foreach (var item in items)
        Console.WriteLine(item);
}
```
