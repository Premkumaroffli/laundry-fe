
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class PwaService {
    private promptEvent: any;
    private showButtonSource = new BehaviorSubject<boolean>(false);
    showButton$ = this.showButtonSource.asObservable();

    constructor() {
        window.addEventListener('beforeinstallprompt', (e: any) => {
            // Prevent the mini-infobar from appearing on mobile
            e.preventDefault();
            // Stash the event so it can be triggered later.
            this.promptEvent = e;
            // Notify the UI that the install button should be shown
            this.showButtonSource.next(true);
        });
    }

    installPwa() {
        if (this.promptEvent) {
            // Show the install prompt
            this.promptEvent.prompt();
            // Wait for the user to respond to the prompt
            this.promptEvent.userChoice.then((choiceResult: { outcome: string }) => {
                if (choiceResult.outcome === 'accepted') {
                    console.log('User accepted the install prompt');
                } else {
                    console.log('User dismissed the install prompt');
                }
                this.promptEvent = null;
                this.showButtonSource.next(false);
            });
        }
    }
}
