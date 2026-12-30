import { Component } from '@angular/core';

@Component({ selector: 'app-header', standalone: true, template: '<header><h1>Student Portal</h1></header>' })
export class HeaderComponent {}

@Component({ selector: 'app-footer', standalone: true, template: '<footer><small>Wipro TalentNext Angular Lab</small></footer>' })
export class FooterComponent {}

@Component({ selector: 'app-home', standalone: true, template: '<p>Welcome to the Angular Student Dashboard.</p>' })
export class HomeComponent {}

@Component({ selector: 'app-student', standalone: true, template: '<p>Student Module Loaded.</p>' })
export class StudentComponent {}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HeaderComponent, HomeComponent, StudentComponent, FooterComponent],
  template: '<app-header /><app-home /><app-student /><app-footer />'
})
export class AppComponent {}
