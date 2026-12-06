import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { RouterExtensions } from '@nativescript/angular';
import { Application } from '@nativescript/core';
import { RadSideDrawer } from 'nativescript-ui-sidedrawer';
import { filter } from 'rxjs/operators';
import { DatabaseService } from './services/database.service';

@Component({
  selector: 'ns-app',
  standalone: false,
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {

  private _activatedUrl = '';

  constructor(
    private router: Router,
    private routerExtensions: RouterExtensions,
    private databaseService: DatabaseService
  ) {}

  ngOnInit(): void {

    this._activatedUrl = '/home';

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this._activatedUrl = event.urlAfterRedirects;
      });

    this.databaseService.inicializarBaseDatos()
      .catch(error => console.log(error));
  }

  isComponentSelected(url: string): boolean {
    return this._activatedUrl === url;
  }

  onNavItemTap(navItemRoute: string): void {

    this.routerExtensions.navigate([navItemRoute], {
      transition: {
        name: 'fade'
      }
    });

    const sideDrawer = Application.getRootView() as RadSideDrawer;
    sideDrawer.closeDrawer();
  }
}