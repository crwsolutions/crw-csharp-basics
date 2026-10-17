<span class="kicker">Hands on</span>

# Hands on
<span class="r-accent"></span>

Maak een `Klant`-class en gebruik `static` en `var` om een klant te tonen.
<!-- .element: class="lead" -->

**Maak een bestand `Klant.cs` aan met deze class:**

```csharp
class Klant
{
    public string Achternaam;
    public DateTime Geboortedatum;

    public int GeefLeeftijd()
    {
        var vandaag = DateTime.Now;
        int leeftijd = vandaag.Year - Geboortedatum.Year;
        if (vandaag.Month < Geboortedatum.Month ||
           (vandaag.Month == Geboortedatum.Month && vandaag.Day < Geboortedatum.Day))
        {
            leeftijd--;
        }
        return leeftijd;
    }
}
```
