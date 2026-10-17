<span class="kicker">C# Basics</span>

# Visibility
<span class="r-accent"></span>

Wie mag een eigenschap of method **zien**?
<!-- .element: class="lead" -->

- **`public`** — iedereen
- **`protected`** — alleen de class zelf en classes die erenven
- **`private`** — alleen de class zelf

```csharp
class Klant
{
    public string Naam;              // iedereen kan lezen/schrijven
    protected string Intern;         // alleen Klant en classes die erven
    private string GeheimeCode;      // alleen Klant zelf
}
```
