import { readFile } from 'node:fs/promises';
import { MailTemplateEngine, type MailTemplateOutput } from '@nestjs/mail';
import Handlebars from 'handlebars';

type CompiledView = (context: object) => string;

const PARTIAL_PREFIX = 'partials/';

export class HandlebarsTemplateEngine extends MailTemplateEngine {
    private readonly hbs = Handlebars.create();
    private compiled?: Promise<Map<string, CompiledView>>;

    constructor(private readonly views: Record<string, URL>) {
        super();
    }

    async render(name: string, context: object): Promise<MailTemplateOutput> {
        const views = await (this.compiled ??= this.compile());
        const html = views.get(`${name}.html`);
        if (!html) throw new Error(`No mail template "${name}.html"`);
        const text = views.get(`${name}.text`);
        const layout = views.get('layout.html');
        const body = html(context);
        return { html: layout ? layout({ ...context, body }) : body, ...(text && { text: text(context) }) };
    }

    private async compile(): Promise<Map<string, CompiledView>> {
        const entries = Object.entries(this.views);
        const sources = await Promise.all(entries.map(([, url]) => readFile(url, 'utf8')));
        const views = new Map<string, CompiledView>();
        entries.forEach(([name], i) => {
            if (name.startsWith(PARTIAL_PREFIX)) this.hbs.registerPartial(name.slice(PARTIAL_PREFIX.length), sources[i]);
            else views.set(name, this.hbs.compile(sources[i], { strict: true, noEscape: name.endsWith('.text') }));
        });
        return views;
    }
}
