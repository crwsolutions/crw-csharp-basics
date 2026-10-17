<span class="kicker">C# Basics</span>

# Hands on
<span class="r-accent"></span>

Zet de som-logic in een method.
<!-- .element: class="lead" -->

1. Maak een method `Som` die twee `int`-waarden accepteert en de som teruggeeft
2. Gebruik `var` voor de variabelen
3. Print het resultaat met string interpolatie

```csharp
var a = 5;
var b = 3;
var resultaat = Som(a, b);

if (resultaat > 10)
{
    Console.WriteLine($"The answer is {resultaat}, greater than 10");
}
else
{
    Console.WriteLine($"The answer is {resultaat}, not greater than 10");
}

int Som(int a, int b)
{
    return a + b;
}
```
<!-- .element: class="fragment" -->