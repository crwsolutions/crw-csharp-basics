<span class="kicker">C# Basics</span>

# var keyword
<span class="r-accent"></span>

`var` laat de compiler het type **zelf bepalen** op basis van de waarde.
<!-- .element: class="lead" -->

```csharp
// Static: direct via de class
var pi = Math.PI;                  // double
var max = Math.Max(3, 7);          // int
var wortel = Math.Sqrt(16);        // double
var vandaag = DateTime.Now.ToString("d");  // string

Console.WriteLine("Hallo!");

// Niet static: je hebt een object nodig
var bestand = new FileInfo("notities.txt");
var bestaat = bestand.Exists;      // Dit specifieke bestand
bestand.Delete();
```
