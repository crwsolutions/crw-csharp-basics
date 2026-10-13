<span class="kicker">C# Basics</span>

# Het `static`-keyword
<span class="r-accent"></span>

Een `static` variabele, property of methode hoort bij de **class zelf**, niet bij een afzonderlijk object. Je kunt deze gebruiken zonder eerst een object te maken.

<!-- .element: class="lead" -->

```csharp
// Static: direct via de class
double pi = Math.PI;                  // 3.14159...
int max = Math.Max(3, 7);             // 7
double wortel = Math.Sqrt(16);        // 4.0
string vandaag = DateTime.Now.ToString("d");

Console.WriteLine("Hallo!");

// Niet static: je hebt een object nodig
FileInfo bestand = new FileInfo("notities.txt");
bool bestaat = bestand.Exists;        // Dit specifieke bestand
bestand.Delete();
```
