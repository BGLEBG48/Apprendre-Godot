# Ouvre le site dans le navigateur, avec l'editeur Godot. Lance par lancer-windows.bat.
$port = 8060
$dossier = [IO.Path]::GetFullPath($PSScriptRoot)
$types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.wasm' = 'application/wasm' }

$serveur = New-Object Net.HttpListener
$serveur.Prefixes.Add("http://localhost:$port/")
$serveur.Start()
Write-Host "Le site est ouvert sur http://localhost:$port/"
Write-Host "Laisse cette fenetre ouverte. Ferme-la pour arreter."
if (-not $env:SANS_NAVIGATEUR) { Start-Process "http://localhost:$port/" }

while ($serveur.IsListening) {
    $echange = $serveur.GetContext()
    $reponse = $echange.Response
    try {
        $nom = [Uri]::UnescapeDataString($echange.Request.Url.AbsolutePath).TrimStart('/')
        if (-not $nom) { $nom = 'index.html' }
        $chemin = [IO.Path]::GetFullPath([IO.Path]::Combine($dossier, $nom))
        # L'editeur Godot a besoin de ces deux en-tetes.
        $reponse.Headers.Add('Cross-Origin-Opener-Policy', 'same-origin')
        $reponse.Headers.Add('Cross-Origin-Embedder-Policy', 'require-corp')
        $reponse.Headers.Add('Cache-Control', 'no-cache')
        $dedans = $chemin.StartsWith($dossier + [IO.Path]::DirectorySeparatorChar)
        if ($dedans -and [IO.File]::Exists($chemin)) {
            $type = $types[[IO.Path]::GetExtension($chemin).ToLower()]
            if ($type) { $reponse.ContentType = $type }
            $fichier = [IO.File]::OpenRead($chemin)
            try {
                $reponse.ContentLength64 = $fichier.Length
                $fichier.CopyTo($reponse.OutputStream)
            } finally { $fichier.Close() }
        } else { $reponse.StatusCode = 404 }
    } catch { Write-Host $_.Exception.Message }
    try { $reponse.Close() } catch { }
}
