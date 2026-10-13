<span class="kicker">C# Basics</span>

# switch
<span class="r-accent"></span>

Een pad kiezen op basis van een waarde.
<!-- .element: class="lead" -->

###### Syntax

```csharp
switch (variabele)
{
    case waarde:
        // uitvoer
        break;
    default:
        // uitvoer
        break;
}
```

###### Voorbeeld

```csharp
switch (dag)
{
    case "maandag":
        Console.WriteLine("Nieuwe week!");
        break;
    // etc...
    default:
        Console.WriteLine("Gewone dag.");
        break;
}
```
