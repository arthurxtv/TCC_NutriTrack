import knex from "../../config/knex";

export async function mediaRefeicao(id_usuario: number, dataInicio: Date, dataFim: Date) {
    try {
        const [media] = await knex("refeicao").where({ id_usuario })
            .whereBetween("criada_em", [dataInicio, dataFim]).sum({
                totalCalorias: "total_calorias",
                totalProteinas: "total_proteinas", totalCarboidratos: "total_carboidratos", totalGorduras: "total_gorduras"
            }).
            select(knex.raw("COUNT(DISTINCT DATE(criada_em AT TIME ZONE 'America/Sao_Paulo')) as dias")) as unknown as {
                totalCalorias: string | null;
                totalProteinas: string | null; totalCarboidratos: string | null;
                totalGorduras: string | null; dias: string
            }[];

        const somaCalorias = Number(media.totalCalorias);
        const somaProteinas = Number(media.totalProteinas);
        const somaCarboidratos = Number(media.totalCarboidratos);
        const somaGorduas = Number(media.totalGorduras);
        const dias = Number(media.dias);
        const totalCalorias = somaCalorias / dias;
        const totalProteinas = somaProteinas / dias;
        const totalCarboidratos = somaCarboidratos / dias;
        const totalGorduras = somaGorduas / dias;

        if (dias === 0) {
            return {
                Medcalorias: 0,
                Medproteinas: 0,
                Medcarboidratos: 0,
                Medgorduras: 0,
                dias_com_registro: 0
            }
        }

        return {
            Medcalorias: Math.round(totalCalorias * 10) / 10,
            Medproteinas: Math.round(totalProteinas * 10) / 10,
            Medcarboidratos: Math.round(totalCarboidratos * 10) / 10,
            Medgorduras: Math.round(totalGorduras * 10) / 10
        }


    } catch (error) {
        console.log(error);
        return new Error('Erro ao mostrar a média');
    }
}