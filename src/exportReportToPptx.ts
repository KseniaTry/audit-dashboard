import pptxgen from "pptxgenjs";
import { RiskLevels, Statuses } from "./types";

interface pptxData {
    statusesCounts: Record<Statuses, number>,
    risksCounts: Record<RiskLevels, number>,
    reportDate: string,
    translateFn: (key: string, word: string) => string;
}

export const exportToPptx = ({ statusesCounts, risksCounts, reportDate, translateFn }: pptxData) => {
    // 1. Create a Presentation
    const pres = new pptxgen();
    pres.layout = 'LAYOUT_16x9';

    // 2. Add a Slide to the presentation
    const slide = pres.addSlide();

    // 3. Add 1+ objects (Tables, Shapes, etc.) to the Slide
    const textboxText = "Исполнение рекомендаций Службы Внутреннего Аудита";
    const textboxOpts = { x: 1, y: 1, color: "363636" };
    slide.addText(textboxText, textboxOpts);

    const statuses = Object.keys(statusesCounts).map((status) => translateFn('statuses', status))
    const statusesValues = Object.values(statusesCounts)

    // диаграмма
    const statusesChartData = [
        {
            name: `Статусы исполнения рекомендаций и количество рекомендаций СВА по состоянию на ${reportDate}`,
            labels: statuses,
            values: statusesValues,
        },
    ];

    slide.addChart(
        pres.ChartType.pie,
        statusesChartData,
        {
            x: 1,
            y: 3,
            w: 3.5,
            h: 2.5,
            showValue: true,
            showLabel: false,
            showPercent: true,
            dataLabelPosition: 'bestFit', // вынесет подписи наружу по краям секторов(чтобы длинный текст статуса + число не обрезались внутри узкого куска пирога).
            showLegend: true,
            legendPos: 'b',
            legendFontSize: 9,
            dataLabelFontSize: 10,
            dataLabelColor: '363636'
        });

    const risks = Object.keys(risksCounts).map((risk) => translateFn('riskLevels', risk))
    const risksValues = Object.values(risksCounts)

    const risksChartData = [
        {
            name: `Уровни рисков по неисполненным рекомендациям по состоянию на ${reportDate}`,
            labels: risks,
            values: risksValues,
        }]

    slide.addChart(
        pres.ChartType.pie,
        risksChartData,
        {
            x: 0.2,
            y: 1.5,
            w: 2.5,
            h: 1.5,
            showValue: true,
            showLabel: false,
            showPercent: true,
            dataLabelPosition: 'outEnd', // вынесет подписи наружу по краям секторов(чтобы длинный текст статуса + число не обрезались внутри узкого куска пирога).
            showLegend: true,
            legendPos: 't',
            legendFontSize: 9,
            dataLabelFontSize: 10,
            dataLabelColor: '363636'
        });

    // 4. Save the Presentation
    pres.writeFile({ fileName: "СВА.pptx" });

}
