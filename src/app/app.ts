import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CourseList } from './components/course-list/course-list';

@Component({
  selector: 'app-root',
  imports: [CourseList],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('capacitate-reporte');
}
