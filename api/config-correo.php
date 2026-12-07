<?php
/**
 * FEILI · Credenciales SMTP (WIMS / correo corporativo)
 *
 * Rellena estos datos con la cuenta de correo del hosting
 * (por ejemplo formulario@tudominio.com) y el servidor SMTP
 * que te indique el panel de WIMS.
 *
 * Este archivo no debe ser accesible desde la web si puedes
 * protegerlo; al menos no lo subas a un repositorio público
 * con la contraseña real.
 */
return [
    // Destino de las consultas (bandeja donde quieres recibirlas)
    'to_email'   => 'carlosymidominio@gmail.com',
    'to_name'    => 'FEILI · Consultas',

    // Cuenta SMTP del hosting (remitente autenticado)
    'smtp_host'  => 'mail.tudominio.com',   // p. ej. mail.tudominio.com o smtp.tudominio.com
    'smtp_port'  => 465,                    // 465 SSL o 587 TLS
    'smtp_secure'=> 'ssl',                  // 'ssl' o 'tls'
    'smtp_user'  => 'formulario@tudominio.com',
    'smtp_pass'  => 'CAMBIAR_ESTA_CLAVE',
    'from_email' => 'formulario@tudominio.com',
    'from_name'  => 'FEILI · Formulario web',

    // Opcional: copia oculta
    'bcc'        => '',
];
