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
    // backfield property
    private DateTime _geboortedatum;
    public DateTime Geboortedatum
    {
        get => _geboortedatum;
        set => _geboortedatum = value;
    }

    //Auto property
    public string Achternaam { get; set; }
}

var klant = new Klant();
klant.Achternaam = "Jansen";
klant.Geboortedatum = new DateTime(1985, 6, 24);
```
