<span class="kicker">Hands on</span>

# Hands on — Label printen
<span class="r-accent"></span>

Print het `Label` van een `Klant` en een `Product`.
<!-- .element: class="lead" -->

```csharp
void PrintLabel(ILabel item)
{
    Console.WriteLine(item.Label);
}

var klant = new Klant();
klant.Achternaam = "Jansen";
klant.Geboortedatum = new DateTime(1985, 6, 24);

var product = new Product();
product.ProductCode = "P-100";
product.Naam = "Toets";

PrintLabel(klant);    // Jansen
PrintLabel(product);  // P-100 Toets
```
<!-- .element: class="fragment" -->
