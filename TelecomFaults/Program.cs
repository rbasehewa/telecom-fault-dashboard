// .NET 8 Minimal API with Cookie Authentication (HttpOnly cookie) + Swagger UI.
// Angular dev origin: http://localhost:4200
// IMPORTANT: For HTTP dev runs, CookieSecurePolicy=None; switch to Always for HTTPS runs.

using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using System.Security.Claims;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// ── Swagger services ────────────────────────────────────────────────────────────
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// ── CORS: allow Angular dev server to call this API and send cookies ───────────
builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins("http://localhost:4200")
     .AllowAnyHeader()
     .AllowAnyMethod()
     .AllowCredentials()));

// ── Cookie auth: server issues HttpOnly cookie; browser sends it automatically ─
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(o =>
    {
        o.Cookie.Name = "tf_auth";
        o.Cookie.HttpOnly = false;                 // JS cannot read the cookie
        o.Cookie.SameSite = SameSiteMode.Lax;     // keep 'Lax' for simple same-site flows
        o.Cookie.SecurePolicy = CookieSecurePolicy.None; // change to Always if you run HTTPS locally
        // APIs should return 401/403 instead of HTML redirects:
        o.Events.OnRedirectToLogin = ctx => { ctx.Response.StatusCode = 401; return Task.CompletedTask; };
        o.Events.OnRedirectToAccessDenied = ctx => { ctx.Response.StatusCode = 403; return Task.CompletedTask; };
    });

builder.Services.AddAuthorization();

// Make enums serialize as strings (nice for clients)
builder.Services.ConfigureHttpJsonOptions(o =>
{
    o.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
});

var app = builder.Build();

/// ── Swagger UI (visible at /swagger) ───────────────────────────────────────────
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Telecom Faults API v1");
        c.RoutePrefix = "swagger";
    });
}

// ── Pipeline ───────────────────────────────────────────────────────────────────
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

// ── In-memory seed data (demo) ─────────────────────────────────────────────────
var sites = new List<Site> {
    new(1,"Fibre Hub - City","North","Fibre"),
    new(2,"5G Tower - Riverside","East","5G"),
    new(3,"Aggregation - Hills","West","Fibre"),
};

var faults = new List<Fault> {
    new(101,1,"Packet loss on core link","Major","2025-01-10T08:30:00Z", null),
    new(102,2,"eNodeB power failure","Critical","2025-01-11T01:10:00Z","2025-01-11T05:55:00Z"),
    new(103,3,"High BER on DWDM span","Low","2025-01-12T12:00:00Z", null),
};

var techs = new List<Technician> {
    new(1,"Ava Nguyen","+61 400 111 222"),
    new(2,"Leo Patel","+61 400 333 444"),
};

// ── AUTH endpoints ─────────────────────────────────────────────────────────────
// POST /api/auth/login  -> validates user and sets HttpOnly cookie
app.MapPost("/api/auth/login", async (LoginDto dto, HttpContext ctx) =>
{
    // TODO: replace with real user check
    if (dto.username is "demo" && dto.password is "pass")
    {
        var claims = new[]
        {
            new Claim(ClaimTypes.Name, dto.username),
            new Claim("role", "noc-admin"),
        };
        var id = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
        await ctx.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, new ClaimsPrincipal(id));
        return Results.NoContent(); // cookie is set
    }
    return Results.Unauthorized();
});

// POST /api/auth/logout -> clears cookie
app.MapPost("/api/auth/logout", async (HttpContext ctx) =>
{
    await ctx.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
    return Results.NoContent();
});

// GET /api/auth/me -> session check for Angular guard
app.MapGet("/api/auth/me", (HttpContext ctx) =>
{
    if (ctx.User?.Identity?.IsAuthenticated == true)
        return Results.Ok(new { user = ctx.User.Identity!.Name!, role = ctx.User.FindFirst("role")?.Value ?? "user" });
    return Results.Unauthorized();
});

// ── PUBLIC endpoints (no auth) ────────────────────────────────────────────────
app.MapGet("/api/sites", () => sites);
app.MapGet("/api/technicians", () => techs);

// ── PROTECTED endpoints (auth required) ───────────────────────────────────────
app.MapGet("/api/faults", () => faults).RequireAuthorization();

app.MapGet("/api/faults/{id:int}", (int id) =>
    faults.FirstOrDefault(f => f.id == id) is { } f ? Results.Ok(f) : Results.NotFound()
).RequireAuthorization();

// POST /api/faults -> create new fault
app.MapPost("/api/faults", (CreateFault req) =>
{
    var id = faults.Any() ? faults.Max(f => f.id) + 1 : 1;
    var f = new Fault(id, req.siteId, req.description, req.severity, DateTime.UtcNow.ToString("o"), null);
    faults.Insert(0, f);
    return Results.Ok(f);
}).RequireAuthorization();

// POST /api/faults/{id}/close -> mark closed
app.MapPost("/api/faults/{id:int}/close", (int id) =>
{
    var i = faults.FindIndex(f => f.id == id);
    if (i < 0) return Results.NotFound();
    var f = faults[i] with { closedOn = DateTime.UtcNow.ToString("o") };
    faults[i] = f;
    return Results.Ok(f);
}).RequireAuthorization();

app.Run();

// ── Records / DTOs ────────────────────────────────────────────────────────────
record LoginDto(string username, string password);
record Site(int id, string name, string region, string type);
record Fault(int id, int siteId, string description, string severity, string openedOn, string? closedOn);
record Technician(int id, string name, string contact);
record CreateFault(int siteId, string description, string severity);
