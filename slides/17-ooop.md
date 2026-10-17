<span class="kicker">C# Basics</span>

# Object-georiënteerd programmeren
<span class="r-accent"></span>

> Als programma's groter worden, wordt het moeilijk om gegevens en functies te vinden.

Objectoriëntatie bundelt functies en variabelen in logische objecten.
<!-- .element: class="lead" -->


- **Object** — een ding met gegevens (eigenschappen) en gedrag (acties).
- `class` — beschrijft het object.
- **Instantiatie** — het maken van een object op basis van een class (`new`).

```csharp
// Een object dat informatie over een bestand bevat
var bestand = new FileInfo("notities.txt");

var bestaat = bestand.Exists; // Gegevens opvragen
bestand.Delete();             // Gedrag uitvoeren
```
