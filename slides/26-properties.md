<span class="kicker">C# Basics</span>

# Properties
<span class="r-accent"></span>

Een **property** is een manier om gegevens van een object bloot te stellen, met eventueel logica erachter.
<!-- .element: class="lead" -->

###### Syntax

```csharp
public string Achternaam { get; set; }
```

###### Voorbeeld

```csharp
class Klant
{
    public string Achternaam { get; set; }
    public DateTime Geboortedatum { get; set; }
}

var klant = new Klant();
klant.Achternaam = "Jansen";
Console.WriteLine(klant.Achternaam);  // Jansen
```
