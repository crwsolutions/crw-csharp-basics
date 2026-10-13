<span class="kicker">Hands on</span>

# Hands on — voorbeeld
<span class="r-accent"></span>

Zo kan het eruit zien.
<!-- .element: class="lead" -->

**`Klant.cs`**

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
```

**`Program.cs`**

```csharp
var klant = new Klant();
klant.Naam = "Colin";
klant.Geboortedatum = new DateTime(1985, 6, 24);

var leeftijd = DateTime.Now.Year - klant.Geboortedatum.Year;

Console.WriteLine(klant.JarigOp());
Console.WriteLine($"Dit jaar wordt {klant.Naam} {leeftijd} jaar.");
```
