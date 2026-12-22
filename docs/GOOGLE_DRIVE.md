# Activar Google Drive en MARGEN

La integración necesita un cliente web de Google del proyecto MARGEN. Funciona con Angular en el navegador. La aplicación local sigue funcionando sin cuenta. El identificador público de producción ya está integrado. La publicación del sitio y la activación del acceso público en Google son pasos independientes.

## Configuración en Google Cloud

1. Entra en [Google Cloud Console](https://console.cloud.google.com/) con la cuenta propietaria. En el selector superior crea un proyecto llamado **MARGEN** y selecciónalo. Mantén MotorLog en su propio proyecto. Conserva el proyecto de MARGEN para que futuras versiones encuentren las mismas copias.
2. En la [biblioteca de APIs](https://console.cloud.google.com/apis/library/drive.googleapis.com) comprueba el proyecto y pulsa **Habilitar** en Google Drive API.
3. En [Google Auth Platform](https://console.cloud.google.com/auth/overview) pulsa **Comenzar** si aparece. En **Marca** escribe MARGEN y selecciona tus correos de asistencia y contacto. Para una cuenta personal selecciona **Externo**, acepta las condiciones y termina la configuración.
4. En [Audiencia](https://console.cloud.google.com/auth/audience) comprueba que la aplicación sea **Externa**. Para abrir el acceso sin una lista de usuarios, sigue el apartado de producción después de publicar las páginas informativas.
5. En [Acceso a datos](https://console.cloud.google.com/auth/scopes) pulsa **Añadir o quitar permisos**. Busca y selecciona solo `https://www.googleapis.com/auth/drive.appdata`. Si no aparece, comprueba el proyecto y que la API está habilitada. Actualiza y guarda.
6. En [Clientes](https://console.cloud.google.com/auth/clients) elige **Crear cliente → Aplicación web**. Usa el nombre **MARGEN web**. En el cliente de producción añade únicamente el origen JavaScript `https://vicnx.github.io`.

   Omite rutas, barras finales y fragmentos como `/margen/` o `/#/settings`. El flujo usa una ventana emergente. Deja vacías las URI de redirección. Guarda.
7. Copia únicamente el **ID de cliente** terminado en `.apps.googleusercontent.com`. Es público y se entrega al navegador. Si necesitas cambiarlo, actualiza el valor de `DRIVE_CLIENT_ID` en [drive-auth.service.ts](../src/app/core/services/drive-auth.service.ts). No compartas ni guardes en el repositorio el secreto, tokens, archivos de credenciales o capturas de la consola. No hace falta una clave API.
8. Reinicia el servidor de desarrollo si estaba abierto. Para Pages se requiere una nueva compilación que incluya el identificador. Configurar Google Cloud por sí solo no modifica la versión publicada.

[Consentimiento y usuarios de prueba](https://developers.google.com/workspace/guides/configure-oauth-consent) · [Cliente web y orígenes](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid) · [Espacio de aplicación](https://developers.google.com/workspace/drive/api/guides/appdata)

## Acceso público en producción

Publicar en GitHub Pages y publicar la aplicación OAuth son dos acciones independientes. La web debe servir las páginas antes de solicitar la revisión. Abre cada dirección en una ventana privada sin iniciar sesión y comprueba que se muestra su propio contenido.

| Campo en Marca | Valor para producción |
|---|---|
| Página principal | `https://vicnx.github.io/margen/about/` |
| Política de privacidad | `https://vicnx.github.io/margen/privacy/` |
| Términos del servicio | `https://vicnx.github.io/margen/terms/` |
| Dominio autorizado que debes comprobar en la consola | `vicnx.github.io` |

- Verifica la propiedad que solicite Google con la cuenta propietaria o editora del proyecto en [Search Console](https://search.google.com/search-console). Para un prefijo de URL usa la ubicación exacta que solicite la consola. Si requiere un archivo en la raíz de `https://vicnx.github.io/`, el repositorio de proyecto que publica en `/margen/` no basta. Comprueba el resultado de la verificación antes de continuar. [Métodos de verificación](https://support.google.com/webmasters/answer/9008080?hl=es).
- Revisa el nombre, el correo de asistencia, los enlaces y el único permiso `drive.appdata`. Revisa la identidad del responsable, el contacto y los textos legales antes del lanzamiento. En **Audiencia → Publicar aplicación** confirma el paso a **En producción**. Sigue los avisos del Centro de verificación y publica la marca si Google lo solicita. El permiso de datos de aplicación está clasificado como no sensible. La comprobación de marca y dominio es independiente.
- Google exige separar desarrollo y producción. Para probar con localhost utiliza otro proyecto de Google Cloud con sus propios usuarios de prueba y cliente web, con orígenes `http://localhost` y `http://localhost:4200`. La compilación actual usa un ID por vez. Mantén el identificador de pruebas fuera de la compilación pública. Las copias de proyectos distintos no se comparten.

[Políticas OAuth de Google](https://developers.google.com/identity/protocols/oauth2/policies) · [Requisitos de producción](https://developers.google.com/identity/protocols/oauth2/production-readiness/policy-compliance) · [Verificación de marca](https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification)

## Primera copia y recuperación

- En el proyecto de desarrollo, arranca con `npm run start:network` y abre [Ajustes](http://localhost:4200/#/settings) en el ordenador. Para Drive en el iPhone usa un origen HTTPS autorizado que sirva esta versión. La IP local HTTP solo permite comprobar el resto de la interfaz.
- Primero usa datos ficticios. En **Ajustes → Copias de seguridad**, pulsa **Conectar con Google Drive**. Si el navegador bloquea la apertura al cargar Google, pulsa de nuevo. Permite la ventana emergente y revisa la cuenta mostrada antes de guardar.
- Pulsa **Guardar copia**. MARGEN sube y verifica la nueva y elimina automáticamente las más antiguas para conservar diez por cuenta. El borrado es definitivo. Si el historial cambia durante el guardado, se omite la limpieza de ese intento. Google oculta este espacio en Mi unidad.
- Si quedan páginas por cargar, el historial indica cuántas copias están visibles. Usa **Ver más copias** hasta que se muestre el total. Al cancelar la revisión de una copia puedes seguir desde la misma fila.
- En otro perfil de navegador vacío abre la misma versión y conecta la misma cuenta. Pulsa **Revisar última** o despliega **Copias anteriores** y pulsa **Revisar** en una versión anterior, comprueba los recuentos, cancela y confirma que no cambió nada. Repite con **Restaurar copia** y comprueba los datos tras recargar. La restauración sustituye los datos locales, sin fusionarlos. Guarda primero una versión si quieres conservarlos.
- Los dos formatos sustituyen categorías y registros. La v1 conserva las deudas locales. La v2 sustituye también las deudas, incluso si la copia contiene cero. Una copia inválida se rechaza antes de escribir y un fallo durante la transacción conserva los datos previos.
- Si el dispositivo no reconoce la versión más reciente, revisa su fecha y contenido. **Guardar aparte** crea una versión independiente bajo la misma regla de retención. Si la lista cambia entre la consulta y el intento de guardado, se detiene la subida para que puedas revisar la nueva versión. No se combinan registros.
- La conexión se mantiene al salir de Ajustes. Al recargar o caducar el permiso, pulsa **Renovar acceso**. MARGEN sugiere a Google la cuenta recordada. Toca el correo de la cuenta conectada para ver **Cambiar cuenta** y **Desconectar**. **Desconectar** u **Olvidar cuenta** eliminan el correo recordado en este navegador y cierran el acceso local. Para retirar el permiso concedido usa [las conexiones de tu cuenta de Google](https://myaccount.google.com/connections). Evita eliminar los datos de aplicación en Drive si quieres conservar las copias.

## Si conservas un archivo antiguo

Los datos que ya están en IndexedDB siguen disponibles al actualizar en el mismo origen y perfil. Si tu única copia está en un archivo, consérvalo y restáuralo primero en una versión anterior compatible, en un perfil de prueba vacío. Actualiza ese mismo origen y perfil a la versión con Drive, compara los datos y guarda una copia. La base `41ce006` solo admite v1. Para v2 necesitas la versión local anterior con Me deben y copia por archivo. Subir el archivo manualmente a Mi unidad no lo trasladará al espacio privado de MARGEN.

## Si falla la conexión

- **Origen no autorizado**. Compara el protocolo, dominio y puerto con los del cliente web. Revisa que el ID pertenezca al proyecto elegido y espera a que se propaguen los cambios.
- **Acceso denegado**. Confirma la cuenta de prueba, el permiso y la API habilitada. Si se cierra la ventana, permite las ventanas emergentes para ese sitio.
- **Sesión caducada o red interrumpida**. Vuelve a conectar y actualiza la lista antes de repetir una subida. Una copia puede haber llegado a Drive aunque se haya interrumpido la verificación. Comprueba su vista previa.
