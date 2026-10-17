<span class="kicker">C# Basics</span>

# Interface — voorbeeld
<span class="r-accent"></span>

`PrintLabel` werkt met elk type dat `ILabel` implementeert.
<!-- .element: class="lead" -->

```mermaid
graph BT
    A["ILabel"]
    B["Klant"] -.-> A
    C["Product"] -.-> A
```

```csharp
var klant = new Klant();
klant.Id = 1;
klant.Achternaam = "De Vries";

var product = new Product();
product.ProductCode = "P-100";
product.Naam = "Toets";

PrintLabel(klant);    // 1 De Vries
PrintLabel(product);  // P-100 Toets

void PrintLabel(ILabel item)
{
    Console.WriteLine(item.Label);
}

```
