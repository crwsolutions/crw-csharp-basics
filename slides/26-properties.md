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
    private DateTime _geboortedatum;

    public string Achternaam { get; set; }

    public DateTime Geboortedatum
    {
        get => _geboortedatum;
        set => _geboortedatum = value;
    }

    public int Leeftijd
    {
        get
        {
            var vandaag = DateTime.Now;
            int leeftijd = vandaag.Year - _geboortedatum.Year;
            if (vandaag.Month < _geboortedatum.Month ||
               (vandaag.Month == _geboortedatum.Month && vandaag.Day < _geboortedatum.Day))
            {
                leeftijd--;
            }
            return leeftijd;
        }
    }
}

var klant = new Klant();
klant.Achternaam = "Jansen";
klant.Geboortedatum = new DateTime(1985, 6, 24);

Console.WriteLine(klant.Leeftijd);  // 41
```
