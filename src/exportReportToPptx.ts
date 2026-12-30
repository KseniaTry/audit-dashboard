import pptxgen from "pptxgenjs";
import { RiskLevels, Statuses } from "./types";
import { Issue } from "./types";
import { format, parseISO } from "date-fns";
import { RISK_VARIANTS, STATUS_VARIANTS, VARIANT_STYLES } from "./const";

function truncate(text: string, maxLength: number) {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength).trimEnd() + '...';
}

interface pptxData {
    statusesCounts: Record<Statuses, number>,
    risksCounts: Record<RiskLevels, number>,
    reportDate: string,
    overdueIssues: Issue[],
    translateFn: (key: string, word: string, params?: Record<string, string | number>) => string;
}

export const exportToPptx = ({ statusesCounts, risksCounts, reportDate, overdueIssues, translateFn }: pptxData) => {
    // 1. Create a Presentation
    const pres = new pptxgen();
    pres.layout = 'LAYOUT_16x9';
    const SLIDE_COLORS = {
        title: '1F2937',
        light: 'FFFFFF',
        dark: '000000',
        muted: '6B7280',
        tableHeaderBg: 'F3F4F6',
        tableBorder: 'E5E7EB',
        dangerBg: 'FEF2F2',
        dangerBorder: 'FCA5A5',
        dangerHex: VARIANT_STYLES.danger.hex
    }

    // 2. Add a Slide to the presentation
    const slide = pres.addSlide();

    // 3. Add 1+ objects (Tables, Shapes, etc.) to the Slide
    // заголовок
    slide.addText(translateFn('slideText', 'title'),
        { x: 0.3, y: 0.25, w: 9.4, h: 0.35, color: SLIDE_COLORS.title, fontSize: 16 });
    // рамка
    slide.addShape(pres.ShapeType.roundRect, {
        x: 0.3,
        y: 0.72,
        w: 3.55,
        h: 2.25,
        fill: { color: SLIDE_COLORS.dangerBg },
        line: { color: SLIDE_COLORS.dangerBorder, width: 1 },
        rectRadius: 0.15
    })

    // диаграмма для статусов (по всем рекомендациям)
    const parsedReportDate = format(parseISO(reportDate), 'dd.MM.yy')
    const statuses = Object.keys(statusesCounts).map((status) => translateFn('statuses', status))
    const statusesValues = Object.values(statusesCounts)
    const statusesColors = (Object.keys(statusesCounts) as Statuses[]).map(
        (status) => VARIANT_STYLES[STATUS_VARIANTS[status]].hex
    );
    const statusesChartData = [
        {
            name: translateFn('slideText', 'statusesChartTitle', { reportDate: parsedReportDate }),
            labels: statuses,
            values: statusesValues,
        },
    ];

    slide.addChart(
        pres.ChartType.pie,
        statusesChartData,
        {
            x: 0.3,
            y: 3.05,
            w: 3.55,
            h: 2.4,
            showValue: true,
            showLabel: false,
            showPercent: true,
            dataLabelPosition: 'bestFit',
            showLegend: true,
            legendPos: 'b',
            legendFontSize: 9,
            dataLabelFontSize: 10,
            dataLabelColor: SLIDE_COLORS.light,
            chartColors: statusesColors
        });

    // диаграмма для рисков (только по просроченным рекомендациям)
    const risks = Object.keys(risksCounts).map((risk) => translateFn('riskLevels', risk))
    const risksValues = Object.values(risksCounts)
    const riskColors = (Object.keys(risksCounts) as RiskLevels[]).map((risk) => VARIANT_STYLES[RISK_VARIANTS[risk]].hex);
    const risksChartData = [
        {
            name: translateFn('slideText', 'risksChartTitle', { reportDate: parsedReportDate }),
            labels: risks,
            values: risksValues,
        }]

    if (risks.length > 0) {
        slide.addText(translateFn('slideText', 'risksChartTitle', { reportDate: parsedReportDate }),
            {
                x: 0.4,
                y: 0.8,
                w: 3.4,
                h: 0.38,
                align: 'center',
                fontSize: 8.5,
                margin: 0
            })
        slide.addChart(
            pres.ChartType.pie,
            risksChartData,
            {
                x: 0.45,
                y: 1.22,
                w: 3.25,
                h: 1.65,
                showValue: true,
                showLabel: false,
                showPercent: true,
                dataLabelPosition: 'outEnd', // вынесет подписи наружу по краям секторов(чтобы длинный текст статуса + число не обрезались внутри узкого куска пирога).
                showLegend: true,
                legendPos: 'b',
                legendFontSize: 9,
                dataLabelFontSize: 8.5,
                dataLabelColor: SLIDE_COLORS.dark,
                chartColors: riskColors
            });

    } else {
        slide.addText(translateFn('slideText', 'noOverdueIssues', { reportDate: parsedReportDate }), { x: 0.4, y: 1.5, w: 3.35, h: 0.6, align: 'center', fontSize: 10, color: '6B7280' })
    }

    // стрелка
    slide.addShape(pres.ShapeType.upArrow, {
        x: 1.92, y: 2.9, w: 0.3, h: 0.25,
        fill: { color: SLIDE_COLORS.dangerBorder },
        line: { color: SLIDE_COLORS.dangerHex, width: 1 }
    })

    // таблица с рекомедациями первые 10
    const tableText = overdueIssues.filter((issue) => issue.riskLevel === 'high')
        .map((issue) => [
            { text: String(issue.number ?? '') },
            { text: truncate(issue.recommendation, 100) },
            { text: issue.responsibleDepartment.join(', ') },
            { text: format(parseISO(issue.scheduledDate), 'dd.MM.yy') }])
    const text = tableText.slice(0, 10)

    const rows: pptxgen.TableRow[] = [
        [
            { text: translateFn('table', 'number'), options: { bold: true, fill: { color: SLIDE_COLORS.tableHeaderBg }, align: 'center' } },
            { text: translateFn('table', 'recommendation'), options: { bold: true, fill: { color: SLIDE_COLORS.tableHeaderBg } } },
            { text: translateFn('table', 'responsibleDepartment'), options: { bold: true, fill: { color: SLIDE_COLORS.tableHeaderBg } } },
            { text: translateFn('table', 'scheduledDateShort'), options: { bold: true, fill: { color: SLIDE_COLORS.tableHeaderBg }, align: 'center' } },
        ],
        ...text,
    ];

    slide.addText(translateFn('slideText', 'tableTitle'),
        { x: 4.15, y: 0.72, w: 5.5, h: 0.3, fontSize: 11, bold: true, color: SLIDE_COLORS.title, margin: 0 })
    slide.addTable(rows, {
        x: 4.15,
        y: 1.05,
        border: { pt: 0.5, color: SLIDE_COLORS.tableBorder },
        valign: 'middle',
        margin: [3, 4, 3, 4],
        fontSize: 7,
        colW: [0.4, 3, 1.5, 0.7]
    })
    if (tableText.length > 10) {
        slide.addText(translateFn('slideText', 'show10', { totalCount: tableText.length }), {
            x: 4.15,
            y: 5.15,
            w: 5.6,
            h: 0.25,
            fontSize: 8,
            italic: true,
            color: SLIDE_COLORS.muted,
            align: 'right',
            margin: 0
        })
    }

    // 4. Save the Presentation
    pres.writeFile({ fileName: translateFn('slideText', 'fileName') });

}
