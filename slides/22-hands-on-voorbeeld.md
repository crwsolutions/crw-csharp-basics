<span class="kicker">Hands on</span>

# Hands on — voorbeeld
<span class="r-accent"></span>

Zo kan `Program.cs` eruit zien.
<!-- .element: class="lead" -->

1. Maak een `Klant`-object aan met jouw achternaam en geboortedatum
<!-- .element: class="fragment" -->
2. Gebruik `Console.WriteLine` met string interpolatie om de klant te tonen
<!-- .element: class="fragment" -->
3. Gebruik `GeefLeeftijd()` om de leeftijd te berekenen
<!-- .element: class="fragment" -->

```csharp
var klant = new Klant();
klant.Achternaam = "Jansen";
klant.Geboortedatum = new DateTime(1985, 6, 24);

Console.WriteLine($"Meneer {klant.Achternaam} is {klant.GeefLeeftijd()} jaar.");
```
<!-- .element: class="fragment" -->
