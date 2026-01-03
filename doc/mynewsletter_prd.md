yDailyDigest

**Documento de Especificaciones de Producto (PRD)**

*MicroSaaS de Newsletters Personalizadas*

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1\. Resumen Ejecutivo

MyDailyDigest es una plataforma que permite a los usuarios actuar como
sus propios editores. El sistema agrega noticias de fuentes RSS
seleccionadas, las filtra por tópicos de interés y las entrega
automáticamente vía email con un diseño personalizado.

2\. Definición del Producto (UX)

El usuario interactúa con un flujo sencillo de tres pasos:

-   **Configuración de Fuentes:** Selección de medios predefinidos o
    adición de URLs RSS propias.

-   **Definición de Intereses:** Selección jerárquica de tópicos
    (Verticales y Sub-verticales).

-   **Personalización de Entrega:** Ajuste de frecuencia
    (diaria/semanal), límite de noticias y estilo visual (plantillas).

3\. Especificaciones Técnicas (Stack)

-   **Frontend:** React (interfaz reactiva y rápida).

-   **Backend & Hosting:** Replit (servidor Express o similar para la
    lógica de usuario).

-   **Base de Datos:** Replit DB o PostgreSQL (almacenamiento de
    preferencias y usuarios).

-   **Automatización y Lógica:** n8n (el motor que procesa los RSS,
    conecta con IA y envía emails).

-   **IA:** OpenAI (GPT-4o-mini) para resúmenes y categorización (vía
    n8n).

4\. Estructura de Épicas e Historias de Usuario

Épica 1: Onboarding y Gestión de Cuenta

-   **H.U. 1.1:** Como usuario, quiero registrarme con mi email para
    tener un perfil guardado.

-   **H.U. 1.2:** Como usuario, quiero validar mi correo para asegurar
    la recepción de la newsletter.

Épica 2: Configuración del Contenido

-   **H.U. 2.1:** Como usuario, quiero buscar medios en un catálogo o
    añadir mi propia URL RSS.

-   **H.U. 2.2:** Como usuario, quiero navegar por un árbol de
    categorías (ej. Tecnología \> IA) para filtrar mis noticias.

-   **H.U. 2.3:** Como usuario, quiero definir un máximo de noticias por
    envío para evitar la sobrecarga de información.

Épica 3: Formato y Automatización

-   **H.U. 3.1:** Como usuario, quiero elegir qué días y a qué hora
    recibir mi email.

-   **H.U. 3.2:** Como usuario, quiero elegir entre plantillas
    (Minimalista, Magazine, Resumen IA) para personalizar mi lectura.

5\. Diseño del Flujo de Datos (Arquitectura)

-   **Frontend (React):** Envía las preferencias a la Base de Datos.

-   **Trigger de n8n:** Se activa por un \"Cron\" (horario).

-   **Procesador n8n:**

> ◦ Extrae los usuarios que deben recibir email en esa hora.
>
> ◦ Consulta los RSS de esos usuarios.
>
> ◦ Filtra noticias por palabras clave/tópicos (usando IA para mayor
> precisión).
>
> ◦ Genera resúmenes (opcionalmente).

-   **Entrega:** n8n construye el HTML y lo envía por un nodo de Email
    (SendGrid/Postmark).

6\. Hoja de Ruta de Monetización (Roadmap)

  -----------------------------------------------------------------------
  **Fase**                **Modelo**              **Características**
  ----------------------- ----------------------- -----------------------
  **MVP (Lanzamiento)**   Gratis                  Fuentes limitadas (3),
                                                  envío semanal, sin
                                                  resúmenes de IA,
                                                  plantilla única.

  **V2 (Crecimiento)**    Freemium                Plan Pro: Envío diario,
                                                  fuentes ilimitadas,
                                                  resúmenes por IA,
                                                  múltiples plantillas.
  -----------------------------------------------------------------------

7\. Próximos Pasos Sugeridos

-   Definir el listado inicial de fuentes RSS para el catálogo
    predefinido.

-   Configurar el primer flujo en n8n para validar que los RSS se leen
    correctamente antes de programar el frontend.

-   Diseñar los tipos de plantillas HTML que se enviarán por correo.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

*MyDailyDigest - Documento de Especificaciones de Producto*