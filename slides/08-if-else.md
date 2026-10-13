<span class="kicker">C# Basics</span>

# if / else
<span class="r-accent"></span>

Een pad kiezen op basis van een voorwaarde.
<!-- .element: class="lead" -->

###### Syntax

```csharp
if (voorwaarde)
{
    // uitvoer als waar
}
else
{
    // uitvoer als onwaar
}
```

###### Voorbeeld

```csharp
int score = 85;

if (score >= 60)
{
    Console.WriteLine("Geslaagd.");
}
else
{
    Console.WriteLine("Probeer het opnieuw.");
}
```
