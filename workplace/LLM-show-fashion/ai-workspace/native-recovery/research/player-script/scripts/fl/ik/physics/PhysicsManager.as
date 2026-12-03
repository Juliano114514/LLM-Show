package fl.ik.physics
{
   import fl.ik.physics.pff.PffLib;
   import flash.display.*;
   import flash.events.*;
   import flash.geom.*;
   import flash.net.*;
   import flash.utils.*;
   
   public class PhysicsManager extends EventDispatcher
   {
      
      private var m_pffLib:Object = null;
      
      private var m_stage:DisplayObjectContainer = null;
      
      private var m_world:World = null;
      
      private var m_running:Boolean = false;
      
      private var m_frameCount:int = 0;
      
      private var m_callbackObj:Object = null;
      
      private var m_collisionCallback:Object = null;
      
      private var m_timer:Timer = null;
      
      private var m_executeFrameLimit:int = -1;
      
      private var m_executeFrameCount:int = 0;
      
      public function PhysicsManager(param1:DisplayObjectContainer)
      {
         super();
         this.m_stage = param1;
         this.m_pffLib = new PffLib();
      }
      
      private function setupCallbacks() : *
      {
         this.m_callbackObj = new Object();
         this.m_callbackObj.totalTime = new Array();
         this.m_callbackObj.startTime = new Array();
         this.m_callbackObj.myTest = function(param1:*, param2:*):*
         {
            trace("called myTest: " + param1 + ", " + param2);
            return param1;
         };
         this.m_callbackObj.initTimer = function(param1:int):*
         {
            trace("init timer " + param1);
            this.totalTime[param1] = 0;
         };
         this.m_callbackObj.startTimer = function(param1:int):*
         {
            var _loc2_:Date = new Date();
            this.startTime[param1] = _loc2_.time;
         };
         this.m_callbackObj.endTimer = function(param1:int):*
         {
            var _loc2_:Date = new Date();
            this.totalTime[param1] += _loc2_.time - this.startTime[param1];
         };
         this.m_callbackObj.collisionCallback = function(param1:*, param2:*):*
         {
            if(m_collisionCallback != null)
            {
               m_collisionCallback(param1,param2);
            }
         };
      }
      
      public function getCallbackObject() : Object
      {
         return this.m_callbackObj;
      }
      
      public function setCollisionCallback(param1:Object) : void
      {
         this.m_pffLib.setCollisionCallback(this.m_world.getID(),param1);
      }
      
      public function createWorld() : World
      {
         this.m_world = new World(this.m_pffLib,this.m_stage);
         return this.m_world;
      }
      
      public function getWorld() : World
      {
         return this.m_world;
      }
      
      public function getLibrary() : Object
      {
         return this.m_pffLib;
      }
      
      public function loadXMLFromFile(param1:String) : *
      {
         var _loc2_:URLLoader = new URLLoader();
         _loc2_.addEventListener(Event.COMPLETE,this.xmlLoadFunc);
         _loc2_.load(new URLRequest(param1));
      }
      
      public function loadXMLFromString(param1:String) : *
      {
         var xml:XML = null;
         var xmlStr:String = param1;
         try
         {
            xml = new XML(xmlStr);
            this.m_world = new World(this.m_pffLib,this.m_stage);
         }
         catch(e:TypeError)
         {
            trace("exception in xmlLoadFromString: " + e.message);
         }
      }
      
      public function execute(param1:Boolean = true, param2:int = -1) : void
      {
         var _loc3_:uint = 0;
         this.m_executeFrameLimit = param2;
         this.m_executeFrameCount = 0;
         if(param1)
         {
            if(!this.m_running)
            {
               this.m_running = true;
               _loc3_ = 1;
               this.m_timer = new Timer(_loc3_);
               this.m_timer.addEventListener(TimerEvent.TIMER,this.frameFunc);
               this.m_timer.start();
            }
         }
         else if(this.m_running)
         {
            this.m_running = false;
            if(this.m_timer != null)
            {
               this.m_timer.stop();
            }
         }
      }
      
      private function xmlLoadFunc(param1:Event) : void
      {
         var phys:XML = null;
         var event:Event = param1;
         try
         {
            phys = new XML(event.target.data);
            this.m_world = new World(this.m_pffLib,this.m_stage);
            this.m_world.loadFromXML(phys);
            dispatchEvent(new Event("xmlParsingComplete"));
         }
         catch(e:TypeError)
         {
            trace("exception in xmlLoadFunc: " + e.message);
         }
      }
      
      private function frameFunc(param1:Event) : void
      {
         this.m_timer.stop();
         if(this.m_executeFrameLimit >= 0)
         {
            if(this.m_executeFrameCount >= this.m_executeFrameLimit)
            {
               this.execute(false);
               dispatchEvent(new Event("executionStopped"));
               return;
            }
            ++this.m_executeFrameCount;
         }
         var _loc2_:Number = 1 / Number(this.m_world.getFPS());
         var _loc3_:int = this.m_world.getStepsPerFrame();
         var _loc4_:Number = Number(this.m_frameCount) * _loc2_;
         var _loc5_:* = _loc2_ / Number(_loc3_);
         var _loc6_:int = 0;
         while(_loc6_ < _loc3_)
         {
            this.m_world.step();
            this.moveScriptedObjects(_loc4_);
            _loc4_ += _loc5_;
            _loc6_++;
         }
         this.m_world.updateAllObjects();
         if(this.m_world.getDrawSprings())
         {
            this.m_world.drawSprings();
         }
         ++this.m_frameCount;
         this.m_timer.start();
      }
      
      private function moveScriptedObjects(param1:Number) : void
      {
         var _loc11_:PhysObj = null;
         var _loc12_:Object = null;
         var _loc13_:Object = null;
         var _loc14_:Number = NaN;
         var _loc15_:Number = NaN;
         var _loc16_:Number = NaN;
         var _loc17_:Number = NaN;
         var _loc18_:Number = NaN;
         var _loc19_:Number = NaN;
         var _loc2_:World = this.getWorld();
         var _loc3_:* = _loc2_.objectCount();
         var _loc4_:* = param1 * Number(_loc2_.getFPS());
         var _loc5_:Number = 1 / Number(this.m_world.getFPS());
         var _loc6_:Number = _loc4_ * _loc5_;
         var _loc7_:Number = (_loc4_ + 1) * _loc5_;
         var _loc8_:Number = (param1 - _loc6_) / (_loc7_ - _loc6_);
         var _loc9_:Number = 1 / (_loc7_ - param1);
         var _loc10_:* = 0;
         while(_loc10_ < _loc3_)
         {
            _loc11_ = _loc2_.getObject(_loc10_);
            if(_loc11_.frameCount() > 0)
            {
               _loc12_ = _loc11_.getFrame(_loc4_);
               _loc13_ = _loc11_.getFrame(_loc4_ + 1);
               _loc14_ = _loc12_.x + _loc8_ * (_loc13_.x - _loc12_.x);
               _loc15_ = _loc12_.y + _loc8_ * (_loc13_.y - _loc12_.y);
               _loc16_ = _loc12_.angle + _loc8_ * (_loc13_.angle - _loc12_.angle);
               _loc11_.setPosition(new Point(_loc14_,_loc15_));
               _loc11_.setOrientation(_loc16_);
               _loc17_ = _loc9_ * (_loc13_.x - _loc14_);
               _loc18_ = _loc9_ * (_loc13_.y - _loc15_);
               _loc19_ = _loc9_ * (_loc13_.angle - _loc16_);
               _loc11_.setLinearVelocity(new Point(_loc17_,_loc18_));
               _loc11_.setAngularVelocity(_loc19_);
            }
            _loc10_++;
         }
      }
   }
}

