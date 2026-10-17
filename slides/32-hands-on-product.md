<span class="kicker">Hands on</span>

# Hands on — Product
<span class="r-accent"></span>

Maak een `Product`-class die ook `ILabel` implementeert.
<!-- .element: class="lead" -->

```csharp
class Product : ILabel
{
    public string ProductCode { get; set; }
    public string Naam { get; set; }

    public string Label => $"{ProductCode} {Naam}";
}
```
<!-- .element: class="fragment" -->
