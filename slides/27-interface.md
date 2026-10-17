<span class="kicker">C# Basics</span>

# Interface
<span class="r-accent"></span>

Een **interface** is een contract: het beschrijft *wat* een class kan, niet *hoe*. Verschillende classes kunnen hetzelfde contract implementeren (**polymorfisme**).
<!-- .element: class="lead" -->

###### Syntax

```csharp
interface ILabel
{
    string Label { get; }
}

class Klant : ILabel
{
    public int Id { get; set; }
    public string Achternaam { get; set; }
    public string Label => $"{Id} {Achternaam}";
}

class Product : ILabel
{
    public string ProductCode { get; set; }
    public string Naam { get; set; }
    public string Label => $"{ProductCode} {Naam}";
}
```
