import { Component, inject } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonIcon, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonGrid, IonRow, IonCol, IonLabel, IonProgressBar } from '@ionic/angular/standalone';
import { environment } from 'src/environments/environment';
import { TensorflowService } from '../services/tensorflow.service';
import { LoadingController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, camera, close, image } from 'ionicons/icons';
import { Camera, CameraResultType, CameraSource} from '@capacitor/camera';

const modelUrl = environment.model_url;

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [IonProgressBar, IonLabel, IonCol, IonRow, IonGrid, IonCardContent, IonCardTitle, IonCardHeader, IonCard, IonIcon, IonButton, IonHeader, IonToolbar, IonTitle, IonContent],
})
export class HomePage {
  private sanitizer =  inject(DomSanitizer);
  private tensorflowService = inject(TensorflowService);
  private loadingCtrl = inject(LoadingController);

  CameraSource = CameraSource;
  imageUrl: SafeUrl | null = null;
  loading: any;
  predictions: { label: string; probability: number; color?: string }[] = [];

  constructor() {
    addIcons({ add, camera, close, image});
  }

  async takePicture(source: CameraSource) {
    const image = await Camera.getPhoto({
      quality: 90,
      resultType: CameraResultType.DataUrl,
      source,
    });

    this.showLoading('Analizando...').then((loading) => {
      this.loading = loading;
      this.loading.present();
    });

    if(image.dataUrl) {
      this.imageUrl = this.sanitizer.bypassSecurityTrustUrl(image.dataUrl);

      const imgElement = new Image();
      imgElement.src = image.dataUrl;

      imgElement.onload = async () => {
        await this.tensorflowService.loadModel(modelUrl);
        const probalities = await this.tensorflowService.predict(imgElement);

        const classLabels = ['Lapiz', 'Regla', 'Sacapuntas', 'Compas'];

        if (probalities instanceof Float32Array) {
          this.predictions = Array.from(probalities).map((probability: number, index: number) => ({
            label: classLabels[index],
            probability,
          })
        );
        this.loading.dismiss();
        } else {
          this.loading.dismiss();

          console.error(
            'Error: las predicciones no son un Float32Array válido'
          );
        }

        const maxProbabilty = Math.max(...this.predictions.map((p) => p.probability));
        const minProbabilty = Math.min(...this.predictions.map((p) => p.probability));

        this.predictions.forEach((prediction) => {
          if (prediction.probability === maxProbabilty) {
            prediction.color = 'success';
          } else if (prediction.probability === minProbabilty) {
            prediction.color = 'danger';
          } else {
            prediction.color = 'warning';
          }
        });
      };
    }
  }

  async showLoading(message: string) {
    const loading = await this.loadingCtrl.create({
      message,
      spinner: 'circles',
      cssClass: 'custom-loading',
      mode: 'ios',
    });

    return loading;
  }
}
