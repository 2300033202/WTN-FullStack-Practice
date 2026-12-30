import {
  AfterContentChecked, AfterContentInit, AfterViewChecked, AfterViewInit,
  Component, DoCheck, Input, OnChanges, OnDestroy, OnInit, SimpleChanges
} from '@angular/core';

@Component({
  selector: 'app-lifecycle-demo',
  standalone: true,
  template: `<p>Lifecycle active for student: {{ studentName }}</p>`
})
export class LifecycleDemoComponent implements OnChanges, OnInit, DoCheck,
    AfterContentInit, AfterContentChecked, AfterViewInit, AfterViewChecked, OnDestroy {
  @Input() studentName = 'Aarav';

  ngOnChanges(changes: SimpleChanges) { console.log('1. ngOnChanges', changes); }
  ngOnInit() { console.log('2. ngOnInit - loading student records'); }
  ngDoCheck() { console.log('3. ngDoCheck'); }
  ngAfterContentInit() { console.log('4. ngAfterContentInit'); }
  ngAfterContentChecked() { console.log('5. ngAfterContentChecked'); }
  ngAfterViewInit() { console.log('6. ngAfterViewInit'); }
  ngAfterViewChecked() { console.log('7. ngAfterViewChecked'); }
  ngOnDestroy() { console.log('8. ngOnDestroy - cleanup'); }
}
