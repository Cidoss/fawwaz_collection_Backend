import { AppService } from './app.service.js';
export declare class AppController {
    private readonly appService;
    constructor(appService: AppService);
    getStatus(): Promise<import("./app.service.js").ApiStatus>;
}
