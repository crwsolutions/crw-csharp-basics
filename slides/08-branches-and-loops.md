<span class="kicker">C# Basics</span>

# Keuzes en herhalingen

> Met **keuzes** bepaalt je programma welke paden het volgt. Met **herhalingen** voert het opdrachten herhaaldelijk uit.

- **Branches** — het programma kiest een pad op basis van een voorwaarde.
- **Loops** — het programma herhaalt opdrachten totdat een voorwaarde niet meer waar is.

```csharp
int score = 85;

if (score >= 90)
{
    Console.WriteLine("Uitstekend!");
}
else if (score >= 60)
{
    Console.WriteLine("Geslaagd.");
}
else
{
    Console.WriteLine("Probeer het opnieuw.");
}

for (int i = 1; i <= 5; i++)
{
    Console.WriteLine($"Ronde {i}");
}
```
