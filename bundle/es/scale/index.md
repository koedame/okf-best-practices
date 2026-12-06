# Escala

Qué ocurrió al crecer los bundles hasta unos 3000 archivos: en qué se fue el tiempo, qué se midió antes de arreglarlo y qué mantuvo el trabajo manejable.

* [Qué cambió con unos 3000 archivos](at-three-thousand-files.md) - Con unos 3000 archivos Markdown repartidos en muchos bundles, el formato aguantó, pero con el tamaño crecieron tres cosas (el tiempo de ejecución del checker, la longitud de los índices y los fallos en las herramientas que rodean al bundle). Un bundle por directorio y un único recorrido por todos ellos mantuvieron el trabajo manejable.
* [La lentitud venía de recalcular, no de leer archivos](recomputation-not-reading.md) - En un bundle de unos 1300 documentos, leer todos los archivos suponía alrededor del 1 % de una ejecución de lint lenta; el resto eran resultados recalculados en cada llamada. Conviene guardar los resultados en caché y acotar el recorrido antes de pasar el bundle a una base de datos o reescribir la herramienta.
* [Crear documentos en bloque sin recargar el bundle cada vez](bulk-creation.md) - Crear unos 1900 documentos llevó alrededor de una hora porque la herramienta recargaba y volvía a analizar todo el bundle después de cada uno. Añadir cada archivo nuevo a lo ya cargado y no volver a analizar el texto sin cambios lo dejó en 20 segundos.
