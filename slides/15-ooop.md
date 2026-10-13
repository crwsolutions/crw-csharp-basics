<span class="kicker">Object-georiënteerd</span>

# Object-georiënteerd programmeren
<span class="r-accent"></span>

Een manier om code te organiseren door gegevens en functies die bij elkaar horen te bundelen in objecten.
<!-- .element: class="lead" -->

> Naarmate programma's groter worden, wordt het moeilijker om gegevens en functies overzichtelijk te organiseren. Objectoriëntatie helpt om structuur en samenhang aan te brengen.

- **Object** — bundelt gegevens en bijbehorende functionaliteit.
- **Class** — beschrijft hoe objecten van dat type eruitzien.
- **Instantiatie** — het maken van een object op basis van een class (`new`).

```csharp
// Een object dat informatie over een bestand bevat
FileInfo bestand = new FileInfo("notities.txt");

bool bestaat = bestand.Exists; // Gegevens opvragen
bestand.Delete();              // Functionaliteit uitvoeren
```
