import { Injectable } from '@nestjs/common';
import * as Minio from 'minio';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UploadService {
    private minioClient: Minio.Client;
    private bucketName: string;

    constructor(private configService: ConfigService) {
        this.bucketName = this.configService.get('MINIO_BUCKET') || 'english-exam-files';
        this.minioClient = new Minio.Client({
            endPoint: 'localhost',
            port: 9000,
            useSSL: false,
            accessKey: this.configService.get('MINIO_ACCESS_KEY') || 'minioadmin',
            secretKey: this.configService.get('MINIO_SECRET_KEY') || 'minioadmin',
        });
        this.initBucket();
    }

    async initBucket() {
        try {
            const exists = await this.minioClient.bucketExists(this.bucketName);
            if (!exists) {
                await this.minioClient.makeBucket(this.bucketName, 'us-east-1');
                const policy = {
                    Version: '2012-10-17',
                    Statement: [
                        {
                            Effect: 'Allow',
                            Principal: { AWS: ['*'] },
                            Action: ['s3:GetObject'],
                            Resource: [`arn:aws:s3:::${this.bucketName}/*`],
                        },
                    ],
                };
                await this.minioClient.setBucketPolicy(this.bucketName, JSON.stringify(policy));
            }
        } catch (err) {
            console.error('Error initializing MinIO bucket:', err);
        }
    }

    async uploadFile(file: Express.Multer.File) {
        const filename = `${Date.now()}-${file.originalname}`;
        await this.minioClient.putObject(
            this.bucketName,
            filename,
            file.buffer,
            file.size,
            { 'Content-Type': file.mimetype }
        );
        return {
            url: `http://localhost:9000/${this.bucketName}/${filename}`,
            filename,
        };
    }
}
