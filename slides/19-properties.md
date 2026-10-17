<span class="kicker">C# Basics</span>

# Properties
<span class="r-accent"></span>

Een **property** is een manier om gegevens van een object bloot te stellen, met eventueel logica erachter.
<!-- .element: class="lead" -->

```csharp
class Klant
{
    private string _achternaam;

    public string Achternaam
    {
        get => _achternaam;
        set => _achternaam = value;
    }
}

var klant = new Klant();
klant.Achternaam = "Jansen";
Console.WriteLine(klant.Achternaam);  // Jansen
```
