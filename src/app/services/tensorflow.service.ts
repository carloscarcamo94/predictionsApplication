import { Injectable } from '@angular/core';
import * as tf from '@tensorflow/tfjs'

@Injectable({
  providedIn: 'root'
})
export class TensorflowService {
  private model: tf.LayersModel | null = null;

  async loadModel(modelUrl: string): Promise<void> {
    this.model = await tf.loadLayersModel(modelUrl);
  }
  async predict(image: HTMLImageElement): Promise<any>{
    if(!this.model) {
      throw new Error('Model is not loaded');
    }
  

  const tensor = tf.browser.fromPixels(image)
    .resizeNearestNeighbor([224, 224])
    .toFloat()
    .expandDims();

  const predictions = this.model?.predict(tensor) as tf.Tensor;

  const data = predictions.dataSync();

  return data
  }
  
  constructor() { }
}
