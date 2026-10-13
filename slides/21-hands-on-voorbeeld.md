<span class="kicker">Hands on</span>

# Hands on — voorbeeld
<span class="r-accent"></span>

Zo kan `Program.cs` eruit zien.
<!-- .element: class="lead" -->

1. Maak een `Klant`-object aan met jouw naam en geboortedatum
2. Gebruik `var` voor al je variabelen
3. Gebruik `Console.WriteLine` met string interpolatie om de klant te tonen
4. Gebruik `GeefLeeftijd()` om de leeftijd te berekenen

```csharp
var klant = new Klant();
klant.Naam = "Colin";
klant.Geboortedatum = new DateTime(1985, 6, 24);

Console.WriteLine($"{klant.Naam} is {klant.GeefLeeftijd()} jaar.");
```
<!-- .element: class="fragment" -->