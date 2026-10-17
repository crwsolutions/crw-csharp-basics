<span class="kicker">Hands on</span>

# Hands on — ILabel
<span class="r-accent"></span>

Implementeer `ILabel` in `Klant`.
<!-- .element: class="lead" -->

```csharp
interface ILabel
{
    string Label { get; }
}

class Klant : ILabel
{
    public string Achternaam { get; set; }
    public DateTime Geboortedatum { get; set; }

    public string Label => Achternaam;
}
```
<!-- .element: class="fragment" -->
