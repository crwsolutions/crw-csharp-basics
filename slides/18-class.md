<span class="kicker">C# Basics</span>

# Class
<span class="r-accent"></span>

Een **class** definieert het object. Hij beschrijft welke gegevens en functionaliteit een object heeft.
<!-- .element: class="lead" -->

#### Voorbeeld

```csharp
class Klant
{
    public string Naam;
    public DateTime Geboortedatum;

    public string JarigOp()
    {
        return $"{Naam} is jarig op {Geboortedatum:dd MMM}";
    }
}

Klant klant = new Klant();
klant.Naam = "Colin";
klant.Geboortedatum = new DateTime(1985, 6, 24);

string jarigOp = klant.JarigOp();  // Colin is jarig op 24 juni
```
