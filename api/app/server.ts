import { env } from "./config/index.js";
import { logger } from "./lib/logger.js";

async function main(): Promise<void> {
    // Cargar los módulos después de validar el entorno.
    const [{ default: app }, { prisma }] = await Promise.all([
        import("./app.js"),
        import("./lib/prisma.js"),
    ]);

    await prisma.$connect();

    logger.info("PostgreSQL conectado correctamente");

    app.listen(env.PORT, () => {
        logger.info(
            { port: env.PORT },
            "API iniciada correctamente"
        );
    });
}

main().catch((error: unknown) => {
    logger.fatal({ err: error }, "Error iniciando API");
    process.exitCode = 1;
});