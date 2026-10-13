<span class="kicker">C# Basics</span>

# String interpolatie
<span class="r-accent"></span>

Gegevens in een string plaatsen met `$"..."`.
<!-- .element: class="lead" -->

###### Syntax

```csharp
$"hallo {naam}";
```

###### Voorbeeld

```csharp
string naam = "Colin";
int leeftijd = 25;

string welkom = $"Hallo {naam}! Je bent {leeftijd} jaar.");   // Hallo Colin! Je bent 25 jaar.
```
