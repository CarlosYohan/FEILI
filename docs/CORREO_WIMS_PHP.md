# Correo del formulario en hosting WIMS (PHP + SMTP)

## Qué necesitas del panel WIMS

1. Crear una cuenta de correo corporativo, por ejemplo:
   - `formulario@tudominio.com`
2. Anotar los datos SMTP que indique el panel (suele ser):
   - Servidor: `mail.tudominio.com` o `smtp.tudominio.com`
   - Puerto: **465** (SSL) o **587** (TLS)
   - Usuario: la cuenta completa
   - Contraseña: la de esa cuenta

## Configurar

Edita `api/config-correo.php`:

- `to_email` → `carlosymidominio@gmail.com` (donde quieres recibir las consultas)
- `smtp_*` y `from_*` → datos de la cuenta del hosting

## Archivos

| Archivo | Función |
|---------|---------|
| `api/enviar-consulta.php` | Recibe el POST del formulario y envía el correo |
| `api/config-correo.php` | Credenciales (no publicar en repos públicos) |
| `api/phpmailer/*` | Librería PHPMailer |

## WhatsApp

No usa API de pago. El botón abre:

`https://wa.me/5352449936?text=...`

con el mensaje de la consulta ya escrito. Funciona igual en el hosting nuevo.
