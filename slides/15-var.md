<span class="kicker">C# Basics</span>

# var keyword
<span class="r-accent"></span>

`var` laat de compiler het type **zelf bepalen** op basis van de waarde.
<!-- .element: class="lead" -->

```csharp
// Expliciet
int leeftijd = 25;
string naam = "Colin";
double prijs = 9.99;

// Met var — zelfde type, compiler beslist
var leeftijd2 = 25;     // int
var naam2 = "Colin";    // string
var prijs2 = 9.99;      // double
```
