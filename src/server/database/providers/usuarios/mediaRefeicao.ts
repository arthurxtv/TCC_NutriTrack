import knex from "../../config/knex";

export async function mediaRefeicao(id_usuario: number, dias: number) {
    const dataInicio = new Date();
    dataInicio.setDate(dataInicio.getDate() - (dias-1));
    dataInicio.setHours(0,0,0,0);
    try {
        const [media] = await knex("refeicao").where({ id_usuario })
            .where("criada_em", ">=", dataInicio).sum({
                totalCalorias: "total_calorias",
                totalProteinas: "total_proteinas", totalCarboidratos: "total_carboidratos", totalGorduras: "total_gorduras"
            }).
            select(knex.raw("COUNT(DISTINCT DATE(criada_em AT TIME ZONE 'America/Sao_Paulo')) as diasComRegistro")) as unknown as {
                totalCalorias: string | null;
                totalProteinas: string | null; totalCarboidratos: string | null;
                totalGorduras: string | null; diasComRegistro: string
            }[];

        const somaCalorias = Number(media.totalCalorias);
        const somaProteinas = Number(media.totalProteinas);
        const somaCarboidratos = Number(media.totalCarboidratos);
        const somaGorduas = Number(media.totalGorduras);
        const dias = Number(media.diasComRegistro);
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
                diasComRegistro: 0
            }
        }

        return {
            Medcalorias: Math.round(totalCalorias * 10) / 10,
            Medproteinas: Math.round(totalProteinas * 10) / 10,
            Medcarboidratos: Math.round(totalCarboidratos * 10) / 10,
            Medgorduras: Math.round(totalGorduras * 10) / 10,
            diasComRegistro : dias
        }


    } catch (error) {
        console.log(error);
        return new Error('Erro ao mostrar a média');
    }
}