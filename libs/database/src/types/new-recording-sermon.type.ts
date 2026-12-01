export interface NewRecordingSermon {
    clientId: string;
    recordedAt: Date;
    preacher: string | null;
    church: string | null;
}
