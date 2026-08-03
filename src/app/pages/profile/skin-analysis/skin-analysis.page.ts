import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

@Component({
  selector: 'app-skin-analysis',
  templateUrl: './skin-analysis.page.html',
  styleUrls: ['./skin-analysis.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule]
})
export class SkinAnalysisPage implements OnInit {

  constructor() { }

  ngOnInit() {
  }

}
