---
type: Practice
title: Usar un solo bundle para un producto repartido en varios repositorios, escribir cada acuerdo compartido una vez y llevar los resultados por repositorio
description: Cuando un cliente y un servidor viven en repositorios distintos, los requisitos siguen siendo un único conjunto. Conviene un bundle fuera de ambos repositorios, cada interfaz entre ellos descrita en un documento, las implementaciones paralelas marcadas con un origen común y las correspondencias de pruebas y los resultados separados para cada repositorio.
tags: [adoption, repositories, traceability]
x-okfbp-nav-title: "Un bundle para varios repositorios"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/one-bundle-across-repositories.md
x-okfbp-source-sha256: "7168138d69df52e4038374d88b28b3a4442e81c1343ffb4c89d6a7bff7bbbc96"
---

# Usar un solo bundle para un producto repartido en varios repositorios, escribir cada acuerdo compartido una vez y llevar los resultados por repositorio

Un producto cuyo cliente y servidor son repositorios separados tiene un solo conjunto de necesidades y requisitos, no dos. Si cada repositorio recibe su propio bundle, el acuerdo entre ambos se escribe dos veces y las dos copias se desfasan. Conviene mantener un único bundle, poner el acuerdo en un solo lugar y llevar por separado, para cada repositorio, lo que depende de su propio historial (correspondencias de pruebas, resultados, contenido desactualizado).

## Qué decidimos

Razonamos sobre dos problemas y elegimos una organización para evitar ambos. No hemos visto ocurrir ninguno en un producto real. Más tarde ejecutamos las dos organizaciones en nuestra herramienta y contamos lo que informaba; los resultados están en «Cómo lo sabemos».

- **Acuerdos duplicados.** El formato de los mensajes entre un cliente y un servidor importa a los dos. Escrito en los documentos de cada repositorio, existiría en dos versiones que nadie compara.
- **El historial de un repositorio marca como desactualizados los resultados del otro.** Nuestra herramienta de trazabilidad decide que un resultado de prueba está caducado mirando los commits posteriores. Si los resultados de dos repositorios se juzgaran con un solo historial, un commit en el cliente haría que los resultados del servidor parecieran viejos.

La organización:

```
product-docs/                 the bundle's own repository (or folder)
  trace.yaml                  configuration: points at the code repositories
  docs/
    index.md                  bundle root (OKF v0.3 §8.1)
    interfaces/               one document per agreement between repositories
    ...
client-repo/                  code only; no files of our tool inside
server-repo/                  code only
```

La configuración nombra los repositorios de código como hermanos del bundle:

```yaml
code_root: ../repos
repos: [client-repo, server-repo]
```

- **Un bundle, en su propio repositorio o carpeta.** Ninguno de los repositorios de código contiene archivos de la herramienta. Los documentos que deben describir ambos lados tienen un lugar natural.
- **Un documento de interfaz por cada acuerdo compartido.** El documento de diseño de cada lado lo enlaza, y el acuerdo no se copia en ninguno. En nuestra herramienta, el documento de interfaz se marca como que tiene un paralelo en cada lado (`parity: true`), y el comando de impacto enumera entonces el otro lado cuando cambia uno.
- **Correspondencias de pruebas y resultados por repositorio.** El comando que asigna pruebas a diseños y los adaptadores que leen los resultados de las pruebas reciben un argumento de repositorio. Un archivo de resultados pertenece a un repositorio, y su caducidad se juzga solo con el historial de ese repositorio.
- **Las implementaciones paralelas comparten un origen.** Cuando el mismo comportamiento se implementa dos veces, por ejemplo en dos frameworks de interfaz, se marca la especificación o el requisito compartido. Un cambio en él señala entonces todas las implementaciones.

## Qué cuesta y cuándo no hacerlo

- **Un tercer lugar.** Alguien tiene que responsabilizarse del repositorio del bundle, y un cambio en un acuerdo necesita un commit allí y commits en los repositorios de código.
- **Nada en el cambio de un repositorio de código recuerda a su autor que debe actualizar el bundle.** Los documentos están en otra parte, así que el vínculo tiene que venir de las comprobaciones de la herramienta, no del pull request.
- **Funciones sin usar.** No encontramos ningún bundle que usara de verdad la marca de paralelo; nuestro bundle de varios repositorios tiene 8 documentos de interfaz y ninguno la lleva. Antes de apoyarse en ello, conviene comprobar en una copia pequeña que la herramienta hace lo que dice su documentación, como hicimos más abajo.
- **No compensa con un solo repositorio, ni con repositorios que no comparten nada.** La situación contraria, dos bundles para un proyecto, tiene sus propios problemas; véase [Un segundo bundle para el mismo proyecto se distancia del primero si no se decide cómo se relacionan](two-bundles-for-one-project.md).

## Cómo lo sabemos

Medido (`measured`), en cuanto a lo que informa la herramienta con cada organización. Primero elegimos esta organización a partir de lo que dice la guía de la herramienta y de cómo funciona su comprobación de caducidad. Después comprobamos los dos problemas.

- **Un acuerdo o dos copias.** En una carpeta temporal montamos un repositorio de cliente, uno de servidor y un bundle, con un documento de diseño por lado. En una organización, el formato de los mensajes era un único documento de interfaz con la marca de paralelo, y los dos documentos de diseño derivaban de él. En la otra, cada lado tenía su propia copia. Cambiamos el código de mensajes del cliente y preguntamos a la herramienta qué tocaba el cambio. Con un solo documento, enumeró el diseño del servidor como el otro lado del mismo acuerdo. Con dos copias, enumeró solo los documentos del cliente. La herramienta se comporta igual cada vez, así que ejecutamos cada organización una sola vez.
- **Resultados por repositorio.** Un producto de varios repositorios de nuestro propio trabajo usa esta organización: un cliente y un servidor comparten un bundle de unos 1400 documentos. Su estado enumeró 3 archivos de resultados, unas 5400 pruebas, y juzgó cada uno con el último commit de su propio repositorio. Los 3 estaban al día, aunque los resultados del servidor eran unas 8 horas más antiguos que los del cliente y el repositorio del cliente tenía 2 commits entre medias.

No vimos desfasarse un par real de acuerdos copiados, porque no tenemos ningún producto organizado así, y no contamos el costo del repositorio adicional. Otro conjunto de herramientas puede necesitar otra división.
